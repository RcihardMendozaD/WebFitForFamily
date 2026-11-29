import { Text, type StyleProp, type TextStyle } from 'react-native';
import { colors } from '@/theme';

/** Texto que muestra **negrita** como en el documento. */
export function RichText({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const parts = text.split('**');
  return (
    <Text style={style}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={{ fontWeight: '800', color: colors.text }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}
