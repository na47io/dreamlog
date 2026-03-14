import { useState, useRef } from 'react'
import { View, Text, Image, Pressable, FlatList, StyleSheet, Alert, Keyboard, RefreshControl } from 'react-native'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useDream, usePostComment, useLikeDream } from '../hooks'
import { agent } from '../api'
import { Screen, Header, Handle, Input, colors, spacing, fontSize, fontFamily } from '../ui'
import { HeartButton } from '../components/HeartShower'

const MOOD_EMOJI: Record<string, string> = {
  nightmare: '😱', anxious: '😰', neutral: '😐', pleasant: '😊', euphoric: '🤩',
}

export function DreamDetailScreen() {
  const route = useRoute<any>()
  const uri = route.params.uri as string
  const nav = useNavigation<any>()
  const { data: dream, isLoading, refetch, isRefetching } = useDream(uri)
  const commentMutation = usePostComment(uri)
  const likeMutation = useLikeDream()
  const [commentText, setCommentText] = useState('')
  const listRef = useRef<FlatList>(null)

  const onComment = async () => {
    if (!commentText.trim() || !dream) return
    try {
      await commentMutation.mutateAsync({
        subjectUri: dream.uri,
        subjectCid: dream.cid,
        text: commentText.trim(),
      })
      setCommentText('')
      Keyboard.dismiss()
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 300)
    } catch (e: any) {
      Alert.alert('Error', e.message)
    }
  }

  if (isLoading || !dream) {
    return <Screen><Text style={s.loading}>loading...</Text></Screen>
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">

      <FlatList
        ref={listRef}
        data={dream.comments || []}
        keyExtractor={(c: any) => c.uri}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: spacing.sm }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListHeaderComponent={
          <View style={s.dreamCard}>
            <View style={s.metaRow}>
              <Text style={s.meta}>{MOOD_EMOJI[dream.mood] || '💭'} </Text>
              <Handle did={dream.did} handle={dream.handle} style={s.meta} />
              <Text style={s.meta}> · vivid {dream.vividness}/5 · weird {dream.weirdness}/5</Text>
            </View>
            <Text style={s.dreamText}>{dream.text}</Text>
            {dream.imageUrl && (
              <Image source={{ uri: dream.imageUrl }} style={s.dreamImage} />
            )}
            <HeartButton
              count={dream.likeCount}
              onPress={() => likeMutation.mutate({ uri: dream.uri, cid: dream.cid })}
              dreamUri={dream.uri}
            />
            {dream.did === agent.did && (
              <Pressable onPress={() => nav.navigate('Compose', { edit: { uri: dream.uri, text: dream.text, vividness: dream.vividness, weirdness: dream.weirdness, mood: dream.mood } })}>
                <Text style={s.editBtn}>edit</Text>
              </Pressable>
            )}
            <Text style={s.commentsLabel}>{dream.comments?.length || 0} comments</Text>
          </View>
        }
        renderItem={({ item }: { item: any }) => (
          <View style={s.comment}>
            <Handle did={item.did} handle={item.handle} style={s.commentHandle} />
            <Text style={s.commentText}>{item.text}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={s.empty}>no comments yet</Text>}
      />

      <View style={s.inputRow}>
        <Input
          placeholder="add a comment..."
          value={commentText}
          onChangeText={setCommentText}
          returnKeyType="send"
          onSubmitEditing={onComment}
          style={s.commentInput}
        />
        <Pressable onPress={onComment} disabled={commentMutation.isPending}>
          <Text style={s.send}>{commentMutation.isPending ? '...' : 'send'}</Text>
        </Pressable>
      </View>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const s = StyleSheet.create({
  loading: { padding: 40, textAlign: 'center', color: colors.textMuted },
  dreamCard: { padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.border },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  meta: { fontSize: fontSize.xs, color: colors.textMuted, fontFamily: fontFamily.regular },
  dreamText: { fontSize: fontSize.xl, lineHeight: 26, marginBottom: spacing.md, color: colors.text, fontFamily: fontFamily.regular },
  dreamImage: { width: '100%', aspectRatio: 1, borderRadius: 6, marginBottom: spacing.md },
  like: { fontSize: fontSize.md, marginBottom: spacing.md },
  editBtn: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.md },
  commentsLabel: { fontSize: fontSize.sm, color: colors.textMuted, fontFamily: fontFamily.demiBold },
  comment: { padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.borderLight },
  commentHandle: { fontSize: fontSize.sm, marginBottom: 2, fontFamily: fontFamily.demiBold },
  commentText: { fontSize: fontSize.base, lineHeight: 20, color: colors.text, fontFamily: fontFamily.regular },
  empty: { padding: spacing.xl, textAlign: 'center', color: colors.textMuted },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.bg },
  commentInput: { flex: 1, marginRight: spacing.sm },
  send: { fontSize: fontSize.base, fontFamily: fontFamily.demiBold, color: colors.accent },
})
