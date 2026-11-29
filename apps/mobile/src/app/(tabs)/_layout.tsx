import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useIsWide } from '@/theme/responsive';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapFocused]}>
      <Text style={[styles.icon, !focused && styles.iconDim]}>{emoji}</Text>
    </View>
  );
}

const TABS = [
  { name: 'index', title: 'Hoy', emoji: '🏠' },
  { name: 'plan', title: 'Entreno', emoji: '🏋️' },
  { name: 'nutrition', title: 'Comidas', emoji: '🍽️' },
  { name: 'shopping', title: 'Compras', emoji: '🛒' },
  { name: 'more', title: 'Más', emoji: '☰' },
] as const;

export default function TabsLayout() {
  const isWide = useIsWide();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        // Computadora / tablet: menú lateral. Celular: barra inferior grande.
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarVariant: isWide ? 'material' : 'uikit',
        tabBarLabelPosition: isWide ? 'beside-icon' : 'below-icon',
        tabBarStyle: isWide
          ? { backgroundColor: colors.surface, borderRightColor: colors.border, width: 220, paddingTop: 16 }
          : {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              height: 68 + insets.bottom,
              paddingTop: 6,
              paddingBottom: Math.max(insets.bottom, 8),
            },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: isWide ? 16 : 12, fontWeight: '700' },
        tabBarItemStyle: isWide ? { justifyContent: 'flex-start', paddingHorizontal: 12, height: 52 } : undefined,
        tabBarActiveBackgroundColor: isWide ? colors.surfaceRaised : undefined,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused }) => <TabIcon emoji={tab.emoji} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 34, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconWrapFocused: { backgroundColor: 'rgba(61,220,132,0.16)' },
  icon: { fontSize: 18 },
  iconDim: { opacity: 0.6 },
});
