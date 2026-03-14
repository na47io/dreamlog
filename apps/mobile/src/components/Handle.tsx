import { Text, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { colors, fontFamily } from '../ui/tokens'

export function Handle({ did, handle, style }: { did: string; handle: string; style?: any }) {
  const nav = useNavigation<any>()

  return (
    <Text style={[s.handle, style]} onPress={() => nav.navigate('Profile', { did })}>
      {handle}
    </Text>
  )
}

const s = StyleSheet.create({
  handle: { fontFamily: fontFamily.demiBold, color: colors.text },
})
