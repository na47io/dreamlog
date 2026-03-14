import { db } from '../db.js'
import type { Feed, FeedSkeleton } from './types.js'

export const recentFeed: Feed = {
  id: 'recent',
  name: 'Last Night',
  description: 'Most recent dreams',

  getSkeleton({ limit, cursor }): FeedSkeleton {
    let query: string
    let params: any[]

    if (cursor) {
      query = `
        SELECT uri, created_at FROM dreams
        WHERE created_at < ?
        ORDER BY created_at DESC
        LIMIT ?
      `
      params = [cursor, limit]
    } else {
      query = `
        SELECT uri, created_at FROM dreams
        ORDER BY created_at DESC
        LIMIT ?
      `
      params = [limit]
    }

    const rows = db.prepare(query).all(...params) as { uri: string; created_at: string }[]

    return {
      posts: rows.map((r) => ({ post: r.uri })),
      cursor: rows.length > 0 ? rows[rows.length - 1].created_at : undefined,
    }
  },
}
