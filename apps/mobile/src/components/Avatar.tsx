import { View, Image, Text } from 'react-native'
import { colors } from '../ui/tokens'

export function Avatar({ uri, handle, size = 40 }: { uri?: string | null; handle?: string; size?: number }) {
  const r = size / 2

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: r, backgroundColor: colors.border }}
      />
    )
  }

  const letter = (handle || '?')[0].toUpperCase()
  return (
    <View style={{
      width: size, height: size, borderRadius: r,
      backgroundColor: colors.chipActiveBg,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{
        fontSize: size * 0.4,
        fontWeight: 'bold',
        color: colors.textMuted,
      }}>
        {letter}
      </Text>
    </View>
  )
}
