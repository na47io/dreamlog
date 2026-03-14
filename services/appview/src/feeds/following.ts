import { db } from '../db.js'
import type { Feed, FeedSkeleton } from './types.js'

export const followingFeed: Feed = {
  id: 'following',
  name: 'Following',
  description: 'Dreams from people you follow',

  getSkeleton({ limit, cursor, did }): FeedSkeleton {
    if (!did) return { posts: [] }

    let query: string
    let params: any[]

    if (cursor) {
      query = `
        SELECT d.uri, d.created_at FROM dreams d
        JOIN follows f ON f.did = ? AND f.subject_did = d.did
        WHERE d.created_at < ?
        ORDER BY d.created_at DESC
        LIMIT ?
      `
      params = [did, cursor, limit]
    } else {
      query = `
        SELECT d.uri, d.created_at FROM dreams d
        JOIN follows f ON f.did = ? AND f.subject_did = d.did
        ORDER BY d.created_at DESC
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
