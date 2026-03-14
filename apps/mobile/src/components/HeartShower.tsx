import { useCallback, useState } from 'react'
import { Pressable, Text, StyleSheet, Animated } from 'react-native'

export function HeartButton({
  count,
  onPress,
}: {
  count: number
  onPress: () => void
  dreamUri?: string
}) {
  const [scale] = useState(() => new Animated.Value(1))

  const handlePress = useCallback(() => {
    scale.stopAnimation()
    scale.setValue(1)
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.4, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start()
    onPress()
  }, [onPress, scale])

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={[s.btn, { transform: [{ scale }] }]}>
        <Text style={s.text}>❤️ {count}</Text>
      </Animated.View>
    </Pressable>
  )
}

export function HeartOverlay() {
  return null
}

const s = StyleSheet.create({
  btn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 14 },
})
