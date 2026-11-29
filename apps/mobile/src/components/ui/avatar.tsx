import { StyleSheet, Text, View } from 'react-native';

/** Avatar cuadrado de perfil (estilo "¿Quién está viendo?"): color + inicial. */
export function Avatar({ name, color, size = 96 }: { name: string; color: string; size?: number }) {
  return (
    <View
      style={[styles.box, { width: size, height: size, borderRadius: size * 0.18, backgroundColor: color }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {/* Brillo diagonal para que no se vea plano */}
      <View style={[styles.shine, { width: size * 1.4, height: size * 0.5, top: -size * 0.15 }]} />
      <Text style={[styles.initial, { fontSize: size * 0.48 }]}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.14)',
    transform: [{ rotate: '-18deg' }],
  },
  initial: { color: '#FFFFFF', fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 6 },
});
