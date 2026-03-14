import { View, Text, Pressable, StyleSheet } from 'react-native'
import { colors, spacing, fontSize, fontFamily } from './tokens'

type Action = { label: string; onPress: () => void }

export function Header({
  title,
  actions,
}: {
  title: string
  actions?: Action[]
}) {
  return (
    <View style={s.header}>
      <Text style={s.title} numberOfLines={1}>{title}</Text>
      {actions && (
        <View style={s.actions}>
          {actions.map((a) => (
            <Pressable key={a.label} onPress={a.onPress}>
              <Text style={s.action}>{a.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: fontSize.xxl, fontFamily: fontFamily.demiBold, color: colors.text, flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.lg },
  action: { fontSize: fontSize.lg, color: colors.accent, fontFamily: fontFamily.medium },
})
