import { useRef } from 'react'
import { Pressable, Text, StyleSheet, Animated } from 'react-native'
import { colors, spacing, fontFamily } from '../ui/tokens'

export function FAB({ label, onPress }: { label: string; onPress: () => void }) {
  const translateY = useRef(new Animated.Value(0)).current

  const show = () => {
    Animated.timing(translateY, { toValue: 0, duration: 150, useNativeDriver: true }).start()
  }

  const hide = () => {
    Animated.timing(translateY, { toValue: 100, duration: 150, useNativeDriver: true }).start()
  }

  return {
    fab: (
      <Animated.View style={[s.fab, { transform: [{ translateY }] }]}>
        <Pressable onPress={onPress} style={({ pressed }) => [s.btn, pressed && s.pressed]}>
          <Text style={s.text}>{label}</Text>
        </Pressable>
      </Animated.View>
    ),
    onScroll: (dy: number) => {
      if (dy > 5) hide()
      else if (dy < -5) show()
    },
  }
}

const s = StyleSheet.create({
  fab: { position: 'absolute', bottom: spacing.xl, right: spacing.xl },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 24,
    elevation: 4,
    shadowColor: colors.purpleDeep,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.95 }] },
  text: { color: colors.accentText, fontSize: 16, fontFamily: fontFamily.demiBold },
})
