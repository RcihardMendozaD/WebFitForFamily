import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { BigButton } from '@/components/ui/big-button';
import { Card } from '@/components/ui/card';
import { Columns, Screen } from '@/components/ui/screen';
import { useAuth } from '@/features/auth/auth-provider';
import { useGuide } from '@/features/program/api';
import { colors, fontSize, radius, spacing } from '@/theme';

export default function MoreScreen() {
  const { user, logout } = useAuth();
  const guide = useGuide();

  return (
    <Screen wide>
      <View style={styles.profile}>
        {user && <Avatar name={user.name} color={user.avatarColor ?? colors.primary} size={88} />}
        <View style={{ flex: 1 }}>
          <Text style={styles.name} accessibilityRole="header">
            {user?.name}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      <Columns>
        <Card title="Tu seguimiento">
          <MenuItem emoji="📈" title="Progreso" detail="Peso, medidas, gráfico e historial de entrenos" href="/progress" />
          <MenuItem emoji="💊" title="Suplementos" detail="Qué tomas, dosis y horario" href="/supplements" />
        </Card>

        <Card title="Tu plan">
          <MenuItem
            emoji="📖"
            title="Mi guía completa"
            detail={guide.data?.sections.length ? `${guide.data.sections.length} secciones del documento del plan` : 'Evaluación, cardio, intercambios, hábitos...'}
            href={"/guide" as Href}
          />
          {guide.data?.sections.slice(0, 4).map((s) => (
            <MenuItem
              key={s.id}
              emoji={s.emoji}
              title={s.title}
              detail={s.summary}
              href={{ pathname: '/guide/[id]', params: { id: s.id } }}
            />
          ))}
        </Card>
      </Columns>

      <View style={styles.actions}>
        <BigButton testID="switch-profile" label="👥 Cambiar de perfil" variant="secondary" onPress={logout} />
      </View>
    </Screen>
  );
}

function MenuItem({ emoji, title, detail, href }: { emoji: string; title: string; detail: string; href: Href }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => router.push(href)}
      style={({ pressed }) => [styles.item, pressed && { opacity: 0.8 }]}
    >
      <Text style={styles.itemEmoji}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemDetail}>{detail}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  name: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
  email: { color: colors.textMuted, fontSize: fontSize.sm },
  actions: { gap: spacing.md, maxWidth: 480 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemEmoji: { fontSize: 26, width: 34, textAlign: 'center' },
  itemTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
  itemDetail: { color: colors.textMuted, fontSize: 14 },
  chevron: { color: colors.textMuted, fontSize: 28 },
});
