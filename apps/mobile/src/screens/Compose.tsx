import { useState, useRef } from 'react'
import { View, Text, Image, ScrollView, Pressable, TextInput, StyleSheet, Alert } from 'react-native'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useSetAtom } from 'jotai'
import { usePostDream, useEditDream } from '../hooks'
import { dreamPostedAtom } from '../atoms'
import { pickImage, takePhoto } from '../lib/image'
import { Screen, Chip, spacing, fontSize, colors, fontFamily } from '../ui'

const MOODS = ['nightmare', 'anxious', 'neutral', 'pleasant', 'euphoric'] as const
const MOOD_EMOJI: Record<string, string> = {
  nightmare: '😱', anxious: '😰', neutral: '😐', pleasant: '😊', euphoric: '🤩',
}

export function ComposeScreen() {
  const nav = useNavigation()
  const route = useRoute<any>()
  const edit = route.params?.edit as { uri: string; text: string; vividness: number; weirdness: number; mood: string } | undefined

  const [text, setText] = useState(edit?.text || '')
  const [vividness, setVividness] = useState(edit?.vividness || 3)
  const [weirdness, setWeirdness] = useState(edit?.weirdness || 3)
  const [mood, setMood] = useState<string>(edit?.mood || 'neutral')
  const [imageUri, setImageUri] = useState<string | null>(null)
  const postMutation = usePostDream()
  const editMutation = useEditDream()
  const scrollRef = useRef<ScrollView>(null)
  const setDreamPosted = useSetAtom(dreamPostedAtom)

  const isEditing = !!edit

  const submit = async () => {
    if (!text.trim()) return
    try {
      if (isEditing) {
        await editMutation.mutateAsync({
          uri: edit.uri,
          dream: { text: text.trim(), vividness, weirdness, mood },
        })
        nav.goBack()
      } else {
        await postMutation.mutateAsync({
          text: text.trim(), vividness, weirdness, mood,
          ...(imageUri ? { imageUri } : {}),
        })
        setDreamPosted(true)
        nav.goBack()
      }
    } catch (e: any) {
      Alert.alert('Error', e.message)
    }
  }

  const isPending = postMutation.isPending || editMutation.isPending

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {!isEditing && imageUri && (
          <View style={s.previewWrap}>
            <Image source={{ uri: imageUri }} style={s.preview} />
            <Pressable onPress={() => setImageUri(null)} style={s.removeBtn}>
              <Text style={s.removeText}>✕</Text>
            </Pressable>
          </View>
        )}

        <View style={s.inputWrap}>
          {!isEditing && (
            <View style={s.inputActions}>
              <Pressable onPress={async () => { const u = await pickImage('post'); if (u) setImageUri(u) }} style={s.inlineBtn}>
                <Text style={s.inlineBtnText}>🖼</Text>
              </Pressable>
              <Pressable onPress={async () => { const u = await takePhoto('post'); if (u) setImageUri(u) }} style={s.inlineBtn}>
                <Text style={s.inlineBtnText}>📷</Text>
              </Pressable>
            </View>
          )}
          <TextInput
            style={s.input}
            placeholder="what did you dream about?"
            value={text}
            onChangeText={setText}
            multiline
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={s.section}>
          <Text style={s.label}>mood</Text>
          <View style={s.row}>
            {MOODS.map((m) => (
              <Chip key={m} label={MOOD_EMOJI[m]} selected={mood === m} onPress={() => setMood(m)} />
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.label}>vividness</Text>
          <View style={s.row}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Chip key={n} label={String(n)} selected={vividness === n} onPress={() => setVividness(n)} />
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.label}>weirdness</Text>
          <View style={s.row}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Chip key={n} label={String(n)} selected={weirdness === n} onPress={() => setWeirdness(n)} />
            ))}
          </View>
        </View>

        <View style={s.bottomPad} />
      </ScrollView>

      <View style={s.actionBar}>
        <Pressable onPress={() => nav.goBack()}>
          <Text style={s.cancelText}>cancel</Text>
        </Pressable>
        <Pressable
          onPress={submit}
          disabled={isPending || !text.trim()}
          style={[s.postBtn, (isPending || !text.trim()) && s.postBtnDisabled]}
        >
          <Text style={s.postText}>{isPending ? '...' : isEditing ? 'save' : 'post'}</Text>
        </Pressable>
      </View>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const s = StyleSheet.create({
  previewWrap: { margin: spacing.lg, marginBottom: 0, borderRadius: 8, overflow: 'hidden', position: 'relative' },
  preview: { width: '100%', height: 120, borderRadius: 8 },
  removeBtn: { position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.5)', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  inputWrap: { padding: spacing.lg, paddingBottom: 0 },
  input: { fontSize: fontSize.lg, lineHeight: 24, minHeight: 100, textAlignVertical: 'top', color: colors.text, fontFamily: fontFamily.regular },
  inputActions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  inlineBtn: { padding: spacing.xs },
  inlineBtnText: { fontSize: 20 },
  section: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  label: { fontSize: fontSize.sm, color: colors.textMuted, fontFamily: fontFamily.medium, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  row: { flexDirection: 'row', gap: spacing.sm },
  bottomPad: { height: 200 },
  actionBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, paddingHorizontal: spacing.lg, borderTopWidth: 1, borderColor: colors.border },
  cancelText: { fontSize: fontSize.lg, color: colors.textMuted, fontFamily: fontFamily.regular },
  postBtn: { backgroundColor: colors.accent, borderRadius: 20, paddingVertical: spacing.sm, paddingHorizontal: spacing.xl },
  postBtnDisabled: { opacity: 0.3 },
  postText: { color: colors.accentText, fontSize: fontSize.sm, fontFamily: fontFamily.demiBold },
})
