import { Pressable, Text, StyleSheet } from 'react-native'
import { colors, spacing } from './tokens'

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string
  selected: boolean
  onPress: () => void
}) {
  return (
    <Pressable onPress={onPress} style={[s.chip, selected && s.active]}>
      <Text>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  chip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    borderColor: colors.accent,
    backgroundColor: colors.chipActiveBg,
  },
})
