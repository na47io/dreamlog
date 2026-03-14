import { View, Text, Pressable, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Handle } from './Handle'
import { HeartButton } from './HeartShower'
import { colors, spacing, fontSize, fontFamily } from '../ui/tokens'

const MOOD_EMOJI: Record<string, string> = {
  nightmare: '😱', anxious: '😰', neutral: '😐', pleasant: '😊', euphoric: '🤩',
}

export type Dream = {
  uri: string
  cid: string
  did: string
  handle: string
  text: string
  vividness: number
  weirdness: number
  mood: string
  tags: string[]
  likeCount: number
  commentCount: number
  hasImage?: boolean
  viewerHasLiked?: boolean
  createdAt: string
}

export function DreamCard({
  dream,
  onLike,
  showHandle = true,
}: {
  dream: Dream
  onLike?: () => void
  showHandle?: boolean
}) {
  const nav = useNavigation<any>()

  return (
    <Pressable style={s.card} onPress={() => nav.navigate('DreamDetail', { uri: dream.uri })}>
      <View style={s.metaRow}>
        <Text style={s.mood}>{MOOD_EMOJI[dream.mood] || '💭'}</Text>
        {showHandle && <Handle did={dream.did} handle={dream.handle} style={s.handleText} />}
        <Text style={s.meta}>vivid {dream.vividness}/5 · weird {dream.weirdness}/5</Text>
      </View>
      <Text style={s.text}>{dream.text}</Text>
      <View style={s.actions}>
        <HeartButton count={dream.likeCount} onPress={onLike || (() => {})} dreamUri={dream.uri} />
        <Text style={s.commentCount}>💬 {dream.commentCount || 0}</Text>
        {dream.hasImage && <Text style={s.commentCount}>🖼</Text>}
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: { padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.border },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  mood: { fontSize: fontSize.xs },
  handleText: { fontSize: fontSize.sm },
  meta: { fontSize: fontSize.xs, color: colors.textMuted, fontFamily: fontFamily.regular },
  text: { fontSize: fontSize.lg, lineHeight: 22, marginBottom: spacing.sm, color: colors.text, fontFamily: fontFamily.regular },
  actions: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  commentCount: { fontSize: fontSize.md, color: colors.textMuted },
})
