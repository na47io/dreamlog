import { Hono } from 'hono'
import { db } from '../db.js'
import { getOnlineCount } from '../realtime.js'

export const statsRoutes = new Hono()

statsRoutes.get('/api/stats', (c) => {
  const users = db.prepare(`SELECT COUNT(*) as count FROM handles`).get() as { count: number }
  const dreams = db.prepare(`SELECT COUNT(*) as count FROM dreams`).get() as { count: number }
  const likes = db.prepare(`SELECT COUNT(*) as count FROM likes`).get() as { count: number }
  const comments = db.prepare(`SELECT COUNT(*) as count FROM comments`).get() as { count: number }
  const follows = db.prepare(`SELECT COUNT(*) as count FROM follows`).get() as { count: number }

  // Activity last 24h
  const dreamsToday = db.prepare(`SELECT COUNT(*) as count FROM dreams WHERE indexed_at > datetime('now', '-1 day')`).get() as { count: number }
  const likesToday = db.prepare(`SELECT COUNT(*) as count FROM likes WHERE indexed_at > datetime('now', '-1 day')`).get() as { count: number }
  const commentsToday = db.prepare(`SELECT COUNT(*) as count FROM comments WHERE indexed_at > datetime('now', '-1 day')`).get() as { count: number }

  // Most active users
  const topDreamers = db.prepare(`
    SELECT d.did, h.handle, COUNT(*) as count
    FROM dreams d
    LEFT JOIN handles h ON h.did = d.did
    GROUP BY d.did
    ORDER BY count DESC
    LIMIT 5
  `).all() as { did: string; handle: string | null; count: number }[]

  return c.json({
    totals: {
      users: users.count,
      dreams: dreams.count,
      likes: likes.count,
      comments: comments.count,
      follows: follows.count,
    },
    last24h: {
      dreams: dreamsToday.count,
      likes: likesToday.count,
      comments: commentsToday.count,
    },
    online: getOnlineCount(),
    topDreamers: topDreamers.map((t) => ({
      handle: t.handle || t.did.slice(-8),
      dreams: t.count,
    })),
  })
})
