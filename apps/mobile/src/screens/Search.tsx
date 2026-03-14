import { useState } from 'react'
import { View, Text, FlatList, StyleSheet, TextInput } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { searchUsers } from '../api'
import { Screen, Handle, colors, spacing, fontSize } from '../ui'

export function SearchScreen() {
  const [query, setQuery] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchUsers(query.trim()),
    enabled: query.trim().length > 0,
    staleTime: 30_000,
  })

  const users = data?.users || []

  return (
    <Screen>
      <View style={s.searchBar}>
        <TextInput
          style={s.input}
          placeholder="search dreamers..."
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
          returnKeyType="search"
        />
      </View>
      <FlatList
        data={users}
        keyExtractor={(u) => u.did}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={s.row}>
            <Handle did={item.did} handle={item.handle} style={s.handle} />
          </View>
        )}
        ListEmptyComponent={
          <Text style={s.empty}>
            {!query ? 'search for dreamers' : isLoading ? 'searching...' : 'no results'}
          </Text>
        }
      />
    </Screen>
  )
}

const s = StyleSheet.create({
  searchBar: { padding: spacing.md, borderBottomWidth: 1, borderColor: colors.border },
  input: { borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 6, padding: spacing.md, fontSize: fontSize.lg },
  row: { padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.borderLight },
  handle: { fontSize: fontSize.lg },
  empty: { padding: 40, textAlign: 'center', color: colors.textMuted },
})
