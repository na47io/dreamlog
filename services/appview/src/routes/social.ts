import { Hono } from 'hono'
import { db } from '../db.js'

export const socialRoutes = new Hono()

socialRoutes.get('/api/followers', (c) => {
  const did = c.req.query('did')
  const q = c.req.query('q')
  if (!did) return c.json({ error: 'did required' }, 400)

  let query = `
    SELECT f.did, h.handle
    FROM follows f
    LEFT JOIN handles h ON h.did = f.did
    WHERE f.subject_did = ?
  `
  const params: any[] = [did]

  if (q) {
    query += ` AND h.handle LIKE ?`
    params.push(`%${q}%`)
  }

  query += ` ORDER BY f.created_at DESC`

  const rows = db.prepare(query).all(...params) as { did: string; handle: string | null }[]

  return c.json({
    users: rows.map((r) => ({
      did: r.did,
      handle: r.handle || r.did.slice(-8),
    })),
  })
})

socialRoutes.get('/api/following', (c) => {
  const did = c.req.query('did')
  const q = c.req.query('q')
  if (!did) return c.json({ error: 'did required' }, 400)

  let query = `
    SELECT f.subject_did as did, h.handle
    FROM follows f
    LEFT JOIN handles h ON h.did = f.subject_did
    WHERE f.did = ?
  `
  const params: any[] = [did]

  if (q) {
    query += ` AND h.handle LIKE ?`
    params.push(`%${q}%`)
  }

  query += ` ORDER BY f.created_at DESC`

  const rows = db.prepare(query).all(...params) as { did: string; handle: string | null }[]

  return c.json({
    users: rows.map((r) => ({
      did: r.did,
      handle: r.handle || r.did.slice(-8),
    })),
  })
})

// Search all users
socialRoutes.get('/api/users/search', (c) => {
  const q = c.req.query('q')
  if (!q) return c.json({ users: [] })

  const rows = db.prepare(`
    SELECT did, handle FROM handles
    WHERE handle LIKE ?
    ORDER BY handle
    LIMIT 50
  `).all(`%${q}%`) as { did: string; handle: string }[]

  return c.json({ users: rows })
})
