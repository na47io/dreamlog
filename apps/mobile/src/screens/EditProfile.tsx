import { useState } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { useNavigation, useRoute } from '@react-navigation/native'
import { updateProfile, uploadAvatar } from '../api'
import { pickAndCompressImage } from '../lib/image'
import { Screen, Header, Input, Button, Avatar, spacing } from '../ui'

export function EditProfileScreen() {
  const nav = useNavigation()
  const route = useRoute<any>()
  const { displayName: initName, bio: initBio, avatarUrl, handle } = route.params

  const [displayName, setDisplayName] = useState(initName || '')
  const [bio, setBio] = useState(initBio || '')
  const [avatar, setAvatar] = useState<string | null>(avatarUrl)
  const [saving, setSaving] = useState(false)

  const handleAvatarPress = async () => {
    const uri = await pickAndCompressImage('avatar')
    if (uri) {
      setAvatar(uri)
      await uploadAvatar(uri)
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      await updateProfile({ displayName: displayName.trim(), description: bio.trim() })
      nav.goBack()
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Screen>
      <Header title="edit profile" actions={[{ label: saving ? '...' : 'save', onPress: save }]} />
      <View style={s.content}>
        <View style={s.avatarWrap}>
          <Button label="change avatar" onPress={handleAvatarPress} variant="link" />
          <Avatar uri={avatar} handle={handle} size={80} />
        </View>
        <Input
          placeholder="display name"
          value={displayName}
          onChangeText={setDisplayName}
          style={s.field}
        />
        <Input
          placeholder="bio"
          value={bio}
          onChangeText={setBio}
          multiline
          style={[s.field, s.bioInput]}
        />
      </View>
    </Screen>
  )
}

const s = StyleSheet.create({
  content: { padding: spacing.lg },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.xl },
  field: { marginBottom: spacing.md },
  bioInput: { minHeight: 80, textAlignVertical: 'top' },
})
