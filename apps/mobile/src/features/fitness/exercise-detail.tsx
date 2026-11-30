import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { exerciseGuide, exerciseImagesUrl, exerciseVideoUrl } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { colors, fontSize, radius, spacing } from '@/theme';

type ExerciseLike = {
  name: string;
  tempo?: string | null;
  restLabel?: string | null;
  alternative?: string | null;
  sets?: number | null;
  reps?: string | null;
};

/** Ventana "Detalle": cómo se hace el ejercicio, video e imágenes. */
export function ExerciseDetail({ exercise, onClose }: { exercise: ExerciseLike | null; onClose: () => void }) {
  if (!exercise) return null;
  const guide = exerciseGuide(exercise.name);
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar detalle" />
      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.caption}>Detalle del ejercicio</Text>
          <Text style={styles.title} accessibilityRole="header">
            {exercise.name}
          </Text>
          {(exercise.sets || exercise.tempo || exercise.restLabel) && (
            <Text style={styles.meta}>
              {[
                exercise.sets ? `${exercise.sets} × ${exercise.reps}` : null,
                exercise.tempo ? `tempo ${exercise.tempo}` : null,
                exercise.restLabel ? `descanso ${exercise.restLabel}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}

          <View style={styles.mediaRow}>
            <View style={{ flex: 1 }}>
              <BigButton label="▶ Ver video" onPress={() => void Linking.openURL(exerciseVideoUrl(exercise.name))} />
            </View>
            <View style={{ flex: 1 }}>
              <BigButton
                label="🖼 Ver imágenes"
                variant="secondary"
                onPress={() => void Linking.openURL(exerciseImagesUrl(exercise.name))}
              />
            </View>
          </View>

          {guide.steps.length > 0 && (
            <>
              <Text style={styles.subtitle}>Cómo se hace</Text>
              {guide.steps.map((step, i) => (
                <View key={i} style={styles.step}>
                  <Text style={styles.stepNumber}>{i + 1}</Text>
                  <Text style={styles.text}>{step}</Text>
                </View>
              ))}
            </>
          )}
          {guide.tips.length > 0 && (
            <>
              <Text style={styles.subtitle}>Cuidados</Text>
              {guide.tips.map((tip, i) => (
                <Text key={i} style={styles.text}>
                  • {tip}
                </Text>
              ))}
            </>
          )}
          {!!exercise.tempo && (
            <Text style={styles.note}>
              Tempo {exercise.tempo} = segundos de bajada – pausa abajo – subida – pausa arriba.
            </Text>
          )}
          {!!exercise.alternative && (
            <View style={styles.alt}>
              <Text style={styles.altLabel}>↺ Alternativa (si te falta equipo o molesta)</Text>
              <Text style={styles.text}>{exercise.alternative}</Text>
            </View>
          )}
          <BigButton label="Cerrar" variant="secondary" onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '88%',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 640,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: { padding: spacing.lg, gap: spacing.md },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '800', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '900' },
  meta: { color: colors.textMuted, fontSize: fontSize.sm },
  mediaRow: { flexDirection: 'row', gap: spacing.sm },
  subtitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '800', marginTop: spacing.sm },
  step: { flexDirection: 'row', gap: spacing.sm },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '900',
    overflow: 'hidden',
  },
  text: { flex: 1, color: colors.textMuted, fontSize: 16, lineHeight: 24 },
  note: { color: colors.focus, fontSize: 14 },
  alt: { backgroundColor: colors.surfaceRaised, borderRadius: radius.md, padding: spacing.md, gap: 4 },
  altLabel: { color: colors.focus, fontSize: 14, fontWeight: '800' },
});
