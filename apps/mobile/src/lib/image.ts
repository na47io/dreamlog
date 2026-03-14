import * as ImagePicker from 'expo-image-picker'
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'

const PRESETS = {
  avatar: { size: 200, quality: 0.8 },
  post: { size: 800, quality: 0.7 },
} as const

async function compress(uri: string, preset: 'avatar' | 'post') {
  const { size, quality } = PRESETS[preset]
  const result = await manipulateAsync(
    uri,
    [{ resize: { width: size } }],
    { compress: quality, format: SaveFormat.JPEG }
  )
  return result.uri
}

export async function pickImage(preset: 'avatar' | 'post') {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  })
  if (result.canceled || !result.assets[0]) return null
  return compress(result.assets[0].uri, preset)
}

export async function takePhoto(preset: 'avatar' | 'post') {
  const { status } = await ImagePicker.requestCameraPermissionsAsync()
  if (status !== 'granted') return null

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  })
  if (result.canceled || !result.assets[0]) return null
  return compress(result.assets[0].uri, preset)
}

export async function pickAndCompressImage(preset: 'avatar' | 'post') {
  return pickImage(preset)
}
