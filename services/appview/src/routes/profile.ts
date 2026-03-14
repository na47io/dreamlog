import { Hono } from 'hono'
import { db } from '../db.js'

export const profileRoutes = new Hono()

profileRoutes.get('/api/profile', async (c) => {
  const did = c.req.query('did')
  if (!did) return c.json({ error: 'did required' }, 400)

  let handle = db.prepare(`SELECT handle FROM handles WHERE did = ?`).get(did) as { handle: string } | undefined

  // Resolve handle on-demand if missing
  if (!handle) {
    const pds = process.env.PDS_URL || 'http://localhost:3000'
    try {
      const res = await fetch(`${pds}/xrpc/com.atproto.repo.describeRepo?repo=${did}`)
      if (res.ok) {
        const data = (await res.json()) as any
        if (data.handle) {
          db.prepare(`INSERT OR REPLACE INTO handles (did, handle) VALUES (?, ?)`).run(did, data.handle)
          handle = { handle: data.handle }
        }
      }
    } catch {}
  }
  const viewerDid = c.req.query('viewer')

  const dreamCount = db.prepare(`SELECT COUNT(*) as count FROM dreams WHERE did = ?`).get(did) as { count: number }
  const likeCount = db.prepare(`SELECT COUNT(*) as count FROM likes WHERE did = ?`).get(did) as { count: number }
  const commentCount = db.prepare(`SELECT COUNT(*) as count FROM comments WHERE did = ?`).get(did) as { count: number }
  const followerCount = db.prepare(`SELECT COUNT(*) as count FROM follows WHERE subject_did = ?`).get(did) as { count: number }
  const followingCount = db.prepare(`SELECT COUNT(*) as count FROM follows WHERE did = ?`).get(did) as { count: number }

  const viewerFollowing = viewerDid
    ? !!(db.prepare(`SELECT 1 FROM follows WHERE did = ? AND subject_did = ?`).get(viewerDid, did))
    : false

  const pdsUrl = process.env.PDS_URL || 'http://localhost:3000'
  let avatarUrl: string | null = null
  let displayName: string | null = null
  let bio: string | null = null
  try {
    const res = await fetch(
      `${pdsUrl}/xrpc/com.atproto.repo.getRecord?repo=${did}&collection=app.bsky.actor.profile&rkey=self`
    )
    if (res.ok) {
      const data = (await res.json()) as any
      displayName = data.value?.displayName || null
      bio = data.value?.description || null
      const avatarRef = data.value?.avatar?.ref?.$link || data.value?.avatar?.ref
      if (avatarRef) {
        avatarUrl = `${pdsUrl}/xrpc/com.atproto.sync.getBlob?did=${did}&cid=${avatarRef}`
      }
    }
  } catch {}

  return c.json({
    did,
    handle: handle?.handle || did.slice(-8),
    displayName,
    bio,
    avatarUrl,
    stats: {
      dreams: dreamCount.count,
      likes: likeCount.count,
      comments: commentCount.count,
      followers: followerCount.count,
      following: followingCount.count,
    },
    viewerFollowing,
  })
})
