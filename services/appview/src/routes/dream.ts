import { Hono } from 'hono'
import { db } from '../db.js'

export const dreamRoutes = new Hono()

dreamRoutes.get('/api/dream', async (c) => {
  const uri = c.req.query('uri')
  if (!uri) return c.json({ error: 'uri required' }, 400)

  const dream = db.prepare(`
    SELECT d.*,
      (SELECT COUNT(*) FROM likes WHERE subject_uri = d.uri) as like_count,
      (SELECT COUNT(*) FROM comments WHERE subject_uri = d.uri) as comment_count,
      (SELECT handle FROM handles WHERE did = d.did) as handle
    FROM dreams d WHERE d.uri = ?
  `).get(uri) as any

  if (!dream) return c.json({ error: 'not found' }, 404)

  const pdsUrl = process.env.PDS_URL || 'http://localhost:3000'

  // Get image URL from PDS record directly for accurate CID
  let imageUrl: string | null = null
  try {
    const [, , did, collection, rkey] = uri.split('/')
    const res = await fetch(
      `${pdsUrl}/xrpc/com.atproto.repo.getRecord?repo=${did}&collection=${collection}&rkey=${rkey}`
    )
    if (res.ok) {
      const data = (await res.json()) as any
      const imgLink = data.value?.image?.ref?.$link
      if (imgLink) {
        imageUrl = `${pdsUrl}/xrpc/com.atproto.sync.getBlob?did=${did}&cid=${imgLink}`
      }
    }
  } catch {}

  const comments = db.prepare(`
    SELECT c.*, (SELECT handle FROM handles WHERE did = c.did) as handle
    FROM comments c
    WHERE c.subject_uri = ?
    ORDER BY c.created_at ASC
  `).all(uri) as any[]

  return c.json({
    uri: dream.uri,
    cid: dream.cid,
    did: dream.did,
    handle: dream.handle || dream.did.slice(-8),
    imageUrl,
    text: dream.text,
    vividness: dream.vividness,
    weirdness: dream.weirdness,
    mood: dream.mood,
    tags: dream.tags ? JSON.parse(dream.tags) : [],
    likeCount: dream.like_count,
    commentCount: dream.comment_count,
    createdAt: dream.created_at,
    comments: comments.map((c: any) => ({
      uri: c.uri,
      did: c.did,
      handle: c.handle || c.did.slice(-8),
      text: c.text,
      createdAt: c.created_at,
    })),
  })
})
