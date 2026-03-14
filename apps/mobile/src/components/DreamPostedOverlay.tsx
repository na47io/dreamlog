import { useEffect, useState } from 'react'
import { StyleSheet, Animated, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

const { height } = Dimensions.get('window')

export function DreamPostedOverlay({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const [opacity] = useState(new Animated.Value(0))
  const [shimmer] = useState(new Animated.Value(0))

  useEffect(() => {
    if (!visible) return

    // Fade in
    Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }).start(() => {
      // Shimmer
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 500, useNativeDriver: true }),
        // Hold briefly
        Animated.delay(200),
        // Hold a beat longer then fade out
        Animated.delay(100),
        Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start(() => {
        shimmer.setValue(0)
        onDone()
      })
    })
  }, [visible])

  if (!visible) return null

  return (
    <Animated.View style={[s.overlay, { opacity }]}>
      <LinearGradient
        colors={['#A0C4FF', '#9B6DFF', '#FF7F66', '#9B6DFF', '#6D9BFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.gradient}
      />
      <Animated.View style={[s.shimmer, {
        opacity: shimmer,
        transform: [{
          translateX: shimmer.interpolate({
            inputRange: [0, 1],
            outputRange: [-200, Dimensions.get('window').width + 200],
          })
        }]
      }]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={s.shimmerGradient}
        />
      </Animated.View>
      <Animated.Text style={[s.text, {
        opacity: shimmer.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1] })
      }]}>
        ✨ dream logged
      </Animated.Text>
    </Animated.View>
  )
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.85,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 200,
  },
  shimmerGradient: {
    flex: 1,
  },
  text: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
})
