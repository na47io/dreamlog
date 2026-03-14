import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSetAtom } from 'jotai'
import { onlineCountAtom } from './atoms'

const APPVIEW = process.env.EXPO_PUBLIC_APPVIEW_URL || 'http://localhost:4000'
const WS_URL = APPVIEW.replace('http', 'ws') + '/ws'

export function useRealtime() {
  const qc = useQueryClient()
  const setOnline = useSetAtom(onlineCountAtom)

  useEffect(() => {
    let ws: WebSocket
    let reconnectTimer: ReturnType<typeof setTimeout>

    function connect() {
      console.log('[realtime] connecting to', WS_URL)
      ws = new WebSocket(WS_URL)

      ws.onopen = () => {
        console.log('[realtime] connected')
      }

      ws.onmessage = (e) => {
        console.log('[realtime] event:', e.data)
        try {
          const event = JSON.parse(e.data)
          if (event.type === 'dream') {
            qc.invalidateQueries({ queryKey: ['feed', 'recent'] })
            qc.invalidateQueries({ queryKey: ['feed', 'following'] })
          }
          if (event.type === 'like') {
            // Just bump the count in cache, no refetch
            const uri = event.data?.subjectUri
            if (uri) {
              for (const feedId of ['recent', 'following', 'author']) {
                qc.setQueriesData({ queryKey: ['feed', feedId] }, (old: any) => {
                  if (!old?.pages) return old
                  return {
                    ...old,
                    pages: old.pages.map((page: any) => ({
                      ...page,
                      dreams: page.dreams?.map((d: any) =>
                        d.uri === uri ? { ...d, likeCount: (d.likeCount || 0) + 1 } : d
                      ),
                    })),
                  }
                })
              }
              qc.setQueryData(['dream', uri], (old: any) => {
                if (!old) return old
                return { ...old, likeCount: (old.likeCount || 0) + 1 }
              })
            }
          }
          if (event.type === 'presence') {
            setOnline(event.data?.online || 0)
          }
          if (event.type === 'comment') {
            qc.invalidateQueries({ queryKey: ['feed', 'recent'] })
            qc.invalidateQueries({ queryKey: ['feed', 'following'] })
            if (event.data?.subjectUri) {
              qc.invalidateQueries({ queryKey: ['dream', event.data.subjectUri] })
            }
          }
        } catch {}
      }

      ws.onclose = () => {
        reconnectTimer = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    return () => {
      clearTimeout(reconnectTimer)
      ws?.close()
    }
  }, [qc])
}
