import { useState, useEffect } from 'react'
import { View, Text, FlatList, StyleSheet } from 'react-native'
import { useRoute } from '@react-navigation/native'
import { getFollowers, getFollowing } from '../api'
import { Screen, Header, Handle, Input, colors, spacing, fontSize } from '../ui'

type User = { did: string; handle: string }

export function UserListScreen() {
  const route = useRoute<any>()
  const { did, type } = route.params as { did: string; type: 'followers' | 'following' }
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const fn = type === 'followers' ? getFollowers : getFollowing
    fn(did, query || undefined).then((data) => {
      setUsers(data.users || [])
      setLoading(false)
    })
  }, [did, type, query])

  return (
    <Screen>
      <Header title={type === 'followers' ? 'Followers' : 'Following'} />
      <View style={s.searchBar}>
        <Input
          placeholder="search..."
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <FlatList
        data={users}
        keyExtractor={(u) => u.did}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Handle did={item.did} handle={item.handle} style={s.handle} />
          </View>
        )}
        ListEmptyComponent={
          <Text style={s.empty}>{loading ? 'loading...' : 'no one here yet'}</Text>
        }
      />
    </Screen>
  )
}

const s = StyleSheet.create({
  searchBar: { padding: spacing.md, borderBottomWidth: 1, borderColor: colors.border },
  row: { padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.borderLight },
  handle: { fontSize: fontSize.lg },
  empty: { padding: 40, textAlign: 'center', color: colors.textMuted },
})
