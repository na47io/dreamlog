import { useMemo } from 'react'
import { View, FlatList, Text, Pressable, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs'
import { useSetAtom, useAtomValue } from 'jotai'
import { useFeed, useLikeDream } from '../hooks'
import { Screen, DreamCard, colors, spacing, fontSize, fontFamily } from '../ui'
import { FAB } from '../components/FAB'
import { Avatar } from '../components/Avatar'
import { activeFeedAtom, onlineCountAtom } from '../atoms'
import { agent } from '../api'
import { useProfile } from '../hooks'

const Tab = createMaterialTopTabNavigator()

function FeedList({ feedId }: { feedId: string }) {
  const { data, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useFeed(feedId)
  const likeMutation = useLikeDream()

  const dreams = useMemo(
    () => data?.pages?.flatMap((p) => p.dreams || []).filter(Boolean) || [],
    [data]
  )

  return (
    <FlatList
      data={dreams}
      keyExtractor={(d, i) => d?.uri || `item-${i}`}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
      onEndReached={() => { if (hasNextPage) fetchNextPage() }}
      onEndReachedThreshold={0.5}
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={s.spinner} /> : null}
      renderItem={({ item }) => (
        <DreamCard
          dream={item}
          onLike={() => likeMutation.mutate({ uri: item.uri, cid: item.cid })}
        />
      )}
      ListEmptyComponent={
        <Text style={s.empty}>
          {feedId === 'following' ? 'follow some dreamers first!' : 'no dreams yet. post one!'}
        </Text>
      }
    />
  )
}

function FollowingTab() { return <FeedList feedId="following" /> }
function EveryoneTab() { return <FeedList feedId="recent" /> }

export function FeedScreen() {
  const nav = useNavigation<any>()
  const activeFeed = useAtomValue(activeFeedAtom)
  const setActiveFeed = useSetAtom(activeFeedAtom)
  const online = useAtomValue(onlineCountAtom)
  const { data: me } = useProfile(agent.did || '')

  const { fab } = FAB({
    label: '+ log dream',
    onPress: () => nav.navigate('Compose'),
  })

  return (
    <Screen>
      <View style={s.header}>
        <View>
          <Text style={s.title}>{activeFeed}</Text>
          {online > 0 && <Text style={s.online}>🟢 {online} online</Text>}
        </View>
        <Pressable onPress={() => nav.navigate('Profile', { did: agent.did })}>
          <Avatar uri={me?.avatarUrl} handle={me?.handle} size={28} />
        </Pressable>
      </View>
      <Tab.Navigator
        screenListeners={{
          state: (e) => {
            const index = (e.data as any).state.index
            setActiveFeed(['Following', 'Everyone'][index])
          },
        }}
        screenOptions={{
          tabBarStyle: { display: 'none' },
          swipeEnabled: true,
          lazy: true,
        }}
      >
        <Tab.Screen name="Following" component={FollowingTab} />
        <Tab.Screen name="Everyone" component={EveryoneTab} />
      </Tab.Navigator>
      {fab}
    </Screen>
  )
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.border },
  title: { fontSize: fontSize.xxl, fontFamily: fontFamily.demiBold, color: colors.text },
  online: { fontSize: fontSize.xs, color: colors.online, fontFamily: fontFamily.regular },
  empty: { textAlign: 'center', padding: 40, color: colors.textMuted, fontFamily: fontFamily.regular },
  spinner: { padding: spacing.xl },
})
