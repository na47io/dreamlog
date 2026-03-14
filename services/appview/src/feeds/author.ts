import { db } from '../db.js'
import type { Feed, FeedSkeleton } from './types.js'

export const authorFeed: Feed = {
  id: 'author',
  name: 'Author',
  description: 'Dreams by a specific user',

  getSkeleton({ limit, cursor, did }): FeedSkeleton {
    if (!did) return { posts: [] }

    let query: string
    let params: any[]

    if (cursor) {
      query = `
        SELECT uri, created_at FROM dreams
        WHERE did = ? AND created_at < ?
        ORDER BY created_at DESC
        LIMIT ?
      `
      params = [did, cursor, limit]
    } else {
      query = `
        SELECT uri, created_at FROM dreams
        WHERE did = ?
        ORDER BY created_at DESC
        LIMIT ?
      `
      params = [did, limit]
    }

    const rows = db.prepare(query).all(...params) as { uri: string; created_at: string }[]

    return {
      posts: rows.map((r) => ({ post: r.uri })),
      cursor: rows.length > 0 ? rows[rows.length - 1].created_at : undefined,
    }
  },
}
