import { AtpAgent, AtpSessionData } from '@atproto/api'
import AsyncStorage from '@react-native-async-storage/async-storage'

// In dev these point to your machine's local IP
// For Expo on a physical device, change to your computer's WiFi IP
const PDS_URL = process.env.EXPO_PUBLIC_PDS_URL || 'http://localhost:3000'
const APPVIEW_URL = process.env.EXPO_PUBLIC_APPVIEW_URL || 'http://localhost:4000'

const SESSION_KEY = 'dreamlog_session'

export const agent = new AtpAgent({
  service: PDS_URL,
  persistSession: async (evt, sess) => {
    if (sess) {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sess))
    } else {
      await AsyncStorage.removeItem(SESSION_KEY)
    }
  },
})

export async function restoreSession(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(SESSION_KEY)
    if (!stored) return false
    const sess = JSON.parse(stored) as AtpSessionData
    await agent.resumeSession(sess)
    return true
  } catch {
    await AsyncStorage.removeItem(SESSION_KEY)
    return false
  }
}

let _handleDomain: string | null = null
export async function getHandleDomain() {
  if (_handleDomain) return _handleDomain
  try {
    const res = await fetch(`${PDS_URL}/xrpc/com.atproto.server.describeServer`)
    const data = await res.json()
    _handleDomain = data.availableUserDomains?.[0] || '.test'
  } catch {
    _handleDomain = '.test'
  }
  return _handleDomain
}

export async function login(handle: string, password: string) {
  const res = await agent.login({ identifier: handle, password })
  console.log('logged in as', agent.session?.did)
  return res.data
}

export async function signup(handle: string, password: string, email: string, inviteCode?: string) {
  const res = await agent.createAccount({ handle, password, email, inviteCode })
  console.log('signed up as', agent.session?.did)
  return res.data
}

export function getSession() {
  return agent.session
}

export async function editDream(uri: string, dream: {
  text: string
  vividness: number
  weirdness: number
  mood: string
}) {
  const rkey = uri.split('/').pop()!
  await agent.com.atproto.repo.putRecord({
    repo: agent.did!,
    collection: 'community.dreamlog.dream',
    rkey,
    record: {
      ...dream,
      createdAt: new Date().toISOString(),
    },
  })
}

export async function postDream(dream: {
  text: string
  vividness: number
  weirdness: number
  mood: string
  imageUri?: string
}) {
  let image: any = undefined

  if (dream.imageUri) {
    const { readAsStringAsync } = await import('expo-file-system/legacy')
    const base64 = await readAsStringAsync(dream.imageUri, { encoding: 'base64' })
    const binary = globalThis.atob(base64)
    const uint8 = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) uint8[i] = binary.charCodeAt(i)

    const uploadRes = await agent.com.atproto.repo.uploadBlob(uint8, {
      encoding: 'image/jpeg',
    })
    image = uploadRes.data.blob
  }

  const { imageUri, ...rest } = dream
  const res = await agent.com.atproto.repo.createRecord({
    repo: agent.did!,
    collection: 'community.dreamlog.dream',
    record: {
      ...rest,
      ...(image ? { image } : {}),
      createdAt: new Date().toISOString(),
    },
  })
  return res.data
}

export async function likeDream(uri: string, cid: string) {
  const res = await agent.com.atproto.repo.createRecord({
    repo: agent.did!,
    collection: 'community.dreamlog.like',
    record: {
      subject: { uri, cid },
      createdAt: new Date().toISOString(),
    },
  })
  return res.data
}

export async function postComment(subjectUri: string, subjectCid: string, text: string) {
  const res = await agent.com.atproto.repo.createRecord({
    repo: agent.did!,
    collection: 'community.dreamlog.comment',
    record: {
      text,
      subject: { uri: subjectUri, cid: subjectCid },
      createdAt: new Date().toISOString(),
    },
  })
  return res.data
}

export async function getDream(uri: string) {
  const res = await fetch(`${APPVIEW_URL}/api/dream?uri=${encodeURIComponent(uri)}`)
  return res.json()
}

export async function updateProfile(fields: { displayName?: string; description?: string }) {
  let existing: any = {}
  try {
    const res = await agent.com.atproto.repo.getRecord({
      repo: agent.did!,
      collection: 'app.bsky.actor.profile',
      rkey: 'self',
    })
    existing = res.data.value
  } catch {}

  await agent.com.atproto.repo.putRecord({
    repo: agent.did!,
    collection: 'app.bsky.actor.profile',
    rkey: 'self',
    record: {
      $type: 'app.bsky.actor.profile',
      ...existing,
      ...fields,
    },
  })
}

export async function uploadAvatar(uri: string) {
  const { File } = await import('expo-file-system/next')
  const file = new File(uri)
  const base64 = await file.base64()
  const binary = globalThis.atob(base64)
  const uint8 = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) uint8[i] = binary.charCodeAt(i)

  const uploadRes = await agent.com.atproto.repo.uploadBlob(uint8, {
    encoding: 'image/jpeg',
  })

  // Save as app.bsky.actor.profile (interop with Bluesky)
  let existing: any = {}
  try {
    const res = await agent.com.atproto.repo.getRecord({
      repo: agent.did!,
      collection: 'app.bsky.actor.profile',
      rkey: 'self',
    })
    existing = res.data.value
  } catch {}

  await agent.com.atproto.repo.putRecord({
    repo: agent.did!,
    collection: 'app.bsky.actor.profile',
    rkey: 'self',
    record: {
      $type: 'app.bsky.actor.profile',
      ...existing,
      avatar: uploadRes.data.blob,
    },
  })

  return uploadRes.data.blob
}

export async function getProfile(did: string) {
  const viewerDid = agent.did || ''
  const res = await fetch(`${APPVIEW_URL}/api/profile?did=${encodeURIComponent(did)}&viewer=${encodeURIComponent(viewerDid)}`)
  return res.json()
}

export async function followUser(subjectDid: string) {
  const res = await agent.com.atproto.repo.createRecord({
    repo: agent.did!,
    collection: 'community.dreamlog.follow',
    record: {
      subject: subjectDid,
      createdAt: new Date().toISOString(),
    },
  })
  return res.data
}

export async function unfollowUser(subjectDid: string) {
  // List follow records to find the one to delete
  const res = await agent.com.atproto.repo.listRecords({
    repo: agent.did!,
    collection: 'community.dreamlog.follow',
    limit: 100,
  })
  const record = res.data.records.find((r: any) => r.value.subject === subjectDid)
  if (record) {
    const rkey = record.uri.split('/').pop()!
    await agent.com.atproto.repo.deleteRecord({
      repo: agent.did!,
      collection: 'community.dreamlog.follow',
      rkey,
    })
  }
}

export async function getFollowers(did: string, q?: string) {
  const params = new URLSearchParams({ did })
  if (q) params.set('q', q)
  const res = await fetch(`${APPVIEW_URL}/api/followers?${params}`)
  return res.json()
}

export async function getFollowing(did: string, q?: string) {
  const params = new URLSearchParams({ did })
  if (q) params.set('q', q)
  const res = await fetch(`${APPVIEW_URL}/api/following?${params}`)
  return res.json()
}

export async function searchUsers(q: string) {
  const res = await fetch(`${APPVIEW_URL}/api/users/search?q=${encodeURIComponent(q)}`)
  return res.json()
}

export async function getFeed(feedId: string = 'recent', cursor?: string, authorDid?: string) {
  const did = authorDid || agent.did || ''
  const params = new URLSearchParams({ limit: '20' })
  if (cursor) params.set('cursor', cursor)
  if (did) params.set('did', did)
  const res = await fetch(`${APPVIEW_URL}/api/feed/${feedId}?${params}`)
  return res.json()
}
