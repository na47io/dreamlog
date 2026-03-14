import { Hono } from 'hono'
import { db } from '../db.js'
import { getFeed, listFeeds } from '../feeds/registry.js'
import { mapDream } from './shared.js'
import type { Dream } from '../db.js'

export const feedRoutes = new Hono()

feedRoutes.get('/api/feeds', (c) => {
  return c.json(listFeeds())
})

feedRoutes.get('/api/feed/:feedId', (c) => {
  const feedId = c.req.param('feedId')
  const limit = Math.min(parseInt(c.req.query('limit') || '50'), 100)
  const cursor = c.req.query('cursor')
  const viewerDid = c.req.query('did')

  const feed = getFeed(feedId)
  if (!feed) return c.json({ error: 'feed not found' }, 404)

  const skeleton = feed.getSkeleton({ limit, cursor, did: viewerDid })
  const uris = skeleton.posts.map((p) => p.post)

  if (uris.length === 0) {
    return c.json({ dreams: [], cursor: skeleton.cursor })
  }

  const placeholders = uris.map(() => '?').join(',')
  const dreams = db
    .prepare(
      `SELECT d.*,
        (SELECT COUNT(*) FROM likes WHERE subject_uri = d.uri) as like_count,
        (SELECT COUNT(*) FROM comments WHERE subject_uri = d.uri) as comment_count,
        (SELECT handle FROM handles WHERE did = d.did) as handle
      FROM dreams d
      WHERE d.uri IN (${placeholders})
      ORDER BY d.created_at DESC`
    )
    .all(...uris) as (Dream & { like_count: number; handle: string | null })[]

  let viewerLikes = new Set<string>()
  if (viewerDid) {
    const likes = db
      .prepare(`SELECT subject_uri FROM likes WHERE did = ? AND subject_uri IN (${placeholders})`)
      .all(viewerDid, ...uris) as { subject_uri: string }[]
    viewerLikes = new Set(likes.map((l) => l.subject_uri))
  }

  return c.json({
    dreams: dreams.map((d) => ({
      ...mapDream(d),
      viewerHasLiked: viewerLikes.has(d.uri),
    })),
    cursor: skeleton.cursor,
  })
})
