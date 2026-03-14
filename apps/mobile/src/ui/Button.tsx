import { Pressable, Text, StyleSheet } from 'react-native'
import { colors, spacing, fontSize, fontFamily } from './tokens'

export function Button({
  label,
  onPress,
  disabled,
  variant = 'primary',
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  variant?: 'primary' | 'link'
}) {
  if (variant === 'link') {
    return (
      <Pressable onPress={onPress} disabled={disabled}>
        <Text style={s.link}>{label}</Text>
      </Pressable>
    )
  }

  return (
    <Pressable style={[s.btn, disabled && s.disabled]} onPress={onPress} disabled={disabled}>
      <Text style={s.btnText}>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 24,
    padding: spacing.md + 2,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  disabled: { opacity: 0.5 },
  btnText: { color: colors.accentText, fontSize: fontSize.lg, fontFamily: fontFamily.demiBold },
  link: { textAlign: 'center', color: colors.textSecondary, fontSize: fontSize.md, fontFamily: fontFamily.regular },
})
