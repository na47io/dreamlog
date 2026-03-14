import { TextInput, TextInputProps, StyleSheet } from 'react-native'
import { colors, spacing, fontSize, fontFamily } from './tokens'

export function Input(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      style={[s.input, props.style]}
    />
  )
}

const s = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: fontSize.lg,
    fontFamily: fontFamily.regular,
    color: colors.text,
    backgroundColor: colors.bg,
  },
})
