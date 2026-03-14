import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFeed, getDream, getProfile, postDream, editDream, postComment, likeDream, followUser, unfollowUser } from './api'

export function useFeed(feedId: string = 'recent', authorDid?: string) {
  return useInfiniteQuery({
    queryKey: ['feed', feedId, authorDid],
    queryFn: ({ pageParam }) => getFeed(feedId, pageParam, authorDid),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.cursor || undefined,
    staleTime: Infinity,
  })
}

export function useDream(uri: string) {
  return useQuery({
    queryKey: ['dream', uri],
    queryFn: () => getDream(uri),
    staleTime: Infinity,
  })
}

export function useProfile(did: string) {
  return useQuery({
    queryKey: ['profile', did],
    queryFn: () => getProfile(did),
  })
}

export function usePostDream() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dream: { text: string; vividness: number; weirdness: number; mood: string }) =>
      postDream(dream),
    onMutate: async (dream) => {
      await qc.cancelQueries({ queryKey: ['feed', 'recent'] })
      const prev = qc.getQueryData(['feed', 'recent'])
      qc.setQueryData(['feed', 'recent'], (old: any) => {
        if (!old?.pages?.[0]) return old
        return {
          ...old,
          pages: [
            {
              ...old.pages[0],
              dreams: [
                {
                  uri: 'optimistic-' + Date.now(),
                  cid: '', did: '', handle: 'you',
                  text: dream.text, vividness: dream.vividness,
                  weirdness: dream.weirdness, mood: dream.mood,
                  tags: [], likeCount: 0, commentCount: 0,
                  viewerHasLiked: false, createdAt: new Date().toISOString(),
                },
                ...old.pages[0].dreams,
              ],
            },
            ...old.pages.slice(1),
          ],
        }
      })
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['feed', 'recent'], ctx.prev)
    },
  })
}

export function useEditDream() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ uri, dream }: { uri: string; dream: { text: string; vividness: number; weirdness: number; mood: string } }) =>
      editDream(uri, dream),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feed'] })
      qc.invalidateQueries({ queryKey: ['dream'] })
    },
  })
}

export function useLikeDream() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ uri, cid }: { uri: string; cid: string }) => likeDream(uri, cid),
    onMutate: async ({ uri }) => {
      // Update all feed variants
      for (const feedId of ['recent', 'following']) {
        qc.setQueryData(['feed', feedId], (old: any) => {
        if (!old?.pages) return old
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            dreams: page.dreams.map((d: any) =>
              d.uri === uri ? { ...d, likeCount: d.likeCount + 1, viewerHasLiked: true } : d
            ),
          })),
        }
      })
      }
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: ['feed'] })
    },
  })
}

export function usePostComment(dreamUri: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ subjectUri, subjectCid, text }: { subjectUri: string; subjectCid: string; text: string }) =>
      postComment(subjectUri, subjectCid, text),
    onMutate: async ({ text }) => {
      await qc.cancelQueries({ queryKey: ['dream', dreamUri] })
      const prev = qc.getQueryData(['dream', dreamUri])
      qc.setQueryData(['dream', dreamUri], (old: any) => ({
        ...old,
        commentCount: (old?.commentCount || 0) + 1,
        comments: [
          ...(old?.comments || []),
          {
            uri: 'optimistic-' + Date.now(),
            did: '', handle: 'you', text,
            createdAt: new Date().toISOString(),
          },
        ],
      }))
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['dream', dreamUri], ctx.prev)
    },
  })
}

export function useFollow(subjectDid: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => followUser(subjectDid),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['profile', subjectDid] })
      const prev = qc.getQueryData(['profile', subjectDid])
      qc.setQueryData(['profile', subjectDid], (old: any) => ({
        ...old,
        viewerFollowing: true,
        stats: { ...old?.stats, followers: (old?.stats?.followers || 0) + 1 },
      }))
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['profile', subjectDid], ctx.prev)
    },
  })
}

export function useUnfollow(subjectDid: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => unfollowUser(subjectDid),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['profile', subjectDid] })
      const prev = qc.getQueryData(['profile', subjectDid])
      qc.setQueryData(['profile', subjectDid], (old: any) => ({
        ...old,
        viewerFollowing: false,
        stats: { ...old?.stats, followers: (old?.stats?.followers || 0) - 1 },
      }))
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['profile', subjectDid], ctx.prev)
    },
  })
}
