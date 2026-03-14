import { useMemo } from 'react'
import { View, Text, FlatList, Pressable, StyleSheet, Alert, RefreshControl, ActivityIndicator } from 'react-native'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useProfile, useFollow, useUnfollow, useFeed, useLikeDream } from '../hooks'
import { Screen, DreamCard, colors, spacing, fontSize, fontFamily } from '../ui'
import { Avatar } from '../components/Avatar'
import { agent, uploadAvatar } from '../api'
import { pickAndCompressImage } from '../lib/image'

export function ProfileScreen() {
  const route = useRoute<any>()
  const nav = useNavigation<any>()
  const did = route.params.did as string
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useProfile(did)
  const { data: feedData, isLoading: feedLoading, refetch: refetchFeed, fetchNextPage, hasNextPage, isFetchingNextPage } = useFeed('author', did)
  const followMutation = useFollow(did)
  const unfollowMutation = useUnfollow(did)
  const likeMutation = useLikeDream()

  const isMe = did === agent.did
  const dreams = useMemo(
    () => feedData?.pages?.flatMap((p) => p.dreams || []).filter(Boolean) || [],
    [feedData]
  )

  const handleAvatarPress = async () => {
    if (!isMe) return
    try {
      const uri = await pickAndCompressImage('avatar')
      if (!uri) return
      await uploadAvatar(uri)
      refetchProfile()
    } catch (e: any) {
      Alert.alert('Error', e.message)
    }
  }

  if (profileLoading || !profile) {
    return <Screen><Text style={s.loading}>loading...</Text></Screen>
  }

  const isFollowing = profile.viewerFollowing

  return (
    <Screen>
      <FlatList
        data={dreams}
        keyExtractor={(d, i) => d?.uri || `item-${i}`}
        refreshControl={<RefreshControl refreshing={feedLoading} onRefresh={() => { refetchProfile(); refetchFeed() }} />}
        onEndReached={() => { if (hasNextPage) fetchNextPage() }}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View style={s.profileHeader}>
            <Pressable onPress={handleAvatarPress}>
              <Avatar uri={profile.avatarUrl} handle={profile.handle} size={100} />
            </Pressable>
            {profile.displayName && <Text style={s.displayName}>{profile.displayName}</Text>}
            <Text style={s.handle}>{profile.handle}</Text>
            {profile.bio && <Text style={s.bio}>{profile.bio}</Text>}

            <View style={s.stats}>
              <View style={s.statItem}>
                <Text style={s.statNum}>{profile.stats.dreams}</Text>
                <Text style={s.statLabel}>dreams</Text>
              </View>
              <Pressable style={s.statItem} onPress={() => nav.push('UserList', { did, type: 'followers' })}>
                <Text style={s.statNum}>{profile.stats.followers}</Text>
                <Text style={s.statLabel}>followers</Text>
              </Pressable>
              <Pressable style={s.statItem} onPress={() => nav.push('UserList', { did, type: 'following' })}>
                <Text style={s.statNum}>{profile.stats.following}</Text>
                <Text style={s.statLabel}>following</Text>
              </Pressable>
            </View>

            {isMe && (
              <Pressable
                style={s.editProfileBtn}
                onPress={() => nav.push('EditProfile', { displayName: profile.displayName, bio: profile.bio, avatarUrl: profile.avatarUrl, handle: profile.handle })}
              >
                <Text style={s.editProfileText}>edit profile</Text>
              </Pressable>
            )}
            {!isMe && (
              <Pressable
                style={[s.followBtn, isFollowing && s.followBtnActive]}
                onPress={() => isFollowing ? unfollowMutation.mutate() : followMutation.mutate()}
                disabled={followMutation.isPending || unfollowMutation.isPending}
              >
                <Text style={[s.followText, isFollowing && s.followTextActive]}>
                  {isFollowing ? 'following' : 'follow'}
                </Text>
              </Pressable>
            )}
          </View>
        }
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={s.spinner} /> : null}
        renderItem={({ item }) => (
          <DreamCard
            dream={item}
            showHandle={false}
            onLike={() => likeMutation.mutate({ uri: item.uri, cid: item.cid })}
          />
        )}
        ListEmptyComponent={<Text style={s.empty}>no dreams yet</Text>}
      />
    </Screen>
  )
}

const s = StyleSheet.create({
  loading: { padding: 40, textAlign: 'center', color: colors.textMuted },
  profileHeader: { paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl, alignItems: 'center', borderBottomWidth: 1, borderColor: colors.border },
  displayName: { fontSize: fontSize.title, fontFamily: fontFamily.bold, marginTop: spacing.md, color: colors.text },
  handle: { fontSize: fontSize.sm, color: colors.textMuted, fontFamily: fontFamily.regular, marginTop: spacing.xs, marginBottom: spacing.sm },
  bio: { fontSize: fontSize.base, color: colors.textSecondary, fontFamily: fontFamily.regular, textAlign: 'center', marginBottom: spacing.lg },
  editProfileBtn: { borderWidth: 1, borderColor: colors.accent, borderRadius: 20, paddingVertical: spacing.sm, paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  editProfileText: { fontSize: fontSize.sm, color: colors.accent, fontFamily: fontFamily.medium },
  stats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: spacing.lg },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: fontSize.xl, fontFamily: fontFamily.bold, color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted, fontFamily: fontFamily.regular },
  followBtn: { borderWidth: 1, borderColor: colors.accent, borderRadius: 20, paddingVertical: spacing.sm, paddingHorizontal: spacing.xl, minWidth: 100, alignItems: 'center' },
  followBtnActive: { borderColor: colors.inputBorder, backgroundColor: colors.chipActiveBg },
  followText: { fontSize: fontSize.sm, fontFamily: fontFamily.demiBold, color: colors.accent },
  followTextActive: { color: colors.textSecondary },
  empty: { textAlign: 'center', padding: 40, color: colors.textMuted },
  spinner: { padding: spacing.xl },
})
