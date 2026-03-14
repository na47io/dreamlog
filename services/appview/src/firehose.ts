import WebSocket from 'ws'
import { Decoder } from 'cbor-x'
import { CarReader } from '@ipld/car'
import * as cborx from 'cbor-x'
import { db } from './db.js'
import { broadcast } from './realtime.js'

const insertDream = db.prepare(`
  INSERT OR IGNORE INTO dreams (uri, cid, did, text, vividness, weirdness, mood, tags, has_image, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`)

const deleteDream = db.prepare(`DELETE FROM dreams WHERE uri = ?`)

const insertLike = db.prepare(`
  INSERT OR IGNORE INTO likes (uri, cid, did, subject_uri, subject_cid, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
`)

const deleteLike = db.prepare(`DELETE FROM likes WHERE uri = ?`)

const insertComment = db.prepare(`
  INSERT OR IGNORE INTO comments (uri, cid, did, subject_uri, subject_cid, text, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

const deleteComment = db.prepare(`DELETE FROM comments WHERE uri = ?`)

const insertFollow = db.prepare(`
  INSERT OR IGNORE INTO follows (uri, cid, did, subject_did, created_at)
  VALUES (?, ?, ?, ?, ?)
`)

const deleteFollow = db.prepare(`DELETE FROM follows WHERE uri = ?`)

const upsertHandle = db.prepare(`INSERT OR REPLACE INTO handles (did, handle) VALUES (?, ?)`)

const COLLECTIONS = new Set([
  'community.dreamlog.dream',
  'community.dreamlog.like',
  'community.dreamlog.comment',
  'community.dreamlog.follow',
])

export function startFirehose() {
  const pdsUrl = process.env.PDS_URL || 'http://localhost:3000'
  const wsUrl = pdsUrl.replace('http', 'ws')
  let ws: WebSocket
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function connect() {
    console.log(`[firehose] connecting to ${wsUrl}`)
    ws = new WebSocket(`${wsUrl}/xrpc/com.atproto.sync.subscribeRepos`)

    ws.on('open', () => {
      console.log('[firehose] connected')
      // Resolve handles for existing accounts
      resolveHandles(pdsUrl)
    })

    ws.on('message', async (raw: Buffer) => {
      try {
        await handleMessage(raw)
      } catch (err: any) {
        console.error('[firehose] error:', err.message)
      }
    })

    ws.on('close', () => {
      console.log('[firehose] disconnected, reconnecting in 3s...')
      reconnectTimer = setTimeout(connect, 3000)
    })

    ws.on('error', (err) => {
      console.error('[firehose] error:', err.message)
    })
  }

  connect()
  return () => {
    if (reconnectTimer) clearTimeout(reconnectTimer)
    ws?.close()
  }
}

async function handleMessage(raw: Buffer) {
  const decoder = new Decoder({ useRecords: false, mapsAsObjects: true })
  const values = decoder.decodeMultiple(raw) as any[]
  if (!values || values.length < 2) return

  const [header, body] = values
  if (header.t !== '#commit' || !body.ops || !body.blocks) return

  const did = body.repo as string
  const ops = body.ops as { action: string; path: string; cid: any }[]

  // Filter for our collections
  const relevant = ops.filter((op) => {
    const collection = op.path.split('/')[0]
    return COLLECTIONS.has(collection)
  })

  if (relevant.length === 0) return

  // Parse the CAR blocks to get record data
  const car = await CarReader.fromBytes(body.blocks)

  for (const op of relevant) {
    const [collection, rkey] = op.path.split('/')
    const uri = `at://${did}/${collection}/${rkey}`

    if (op.action === 'delete') {
      if (collection === 'community.dreamlog.dream') deleteDream.run(uri)
      if (collection === 'community.dreamlog.like') deleteLike.run(uri)
      if (collection === 'community.dreamlog.comment') deleteComment.run(uri)
      if (collection === 'community.dreamlog.follow') deleteFollow.run(uri)
      console.log(`[firehose] deleted ${uri}`)
      continue
    }

    if (op.action === 'create' || op.action === 'update') {
      // CID comes as a CBOR Tag object
      const cidBuf = op.cid?.value ? Buffer.from(op.cid.value) : null
      if (!cidBuf) continue
      const cidStr = cidBuf.toString('base64url')

      // Find the matching block in the CAR and decode the record
      let record: any = null
      for await (const block of car.blocks()) {
        try {
          const decoded = cborx.decode(block.bytes)
          if (decoded && typeof decoded === 'object' && decoded.createdAt) {
            record = decoded
            break
          }
        } catch {}
      }

      if (collection === 'community.dreamlog.dream') {
        insertDream.run(
          uri, cidStr, did,
          record.text, record.vividness, record.weirdness, record.mood,
          record.tags ? JSON.stringify(record.tags) : null,
          record.image ? 1 : 0,
          record.createdAt
        )
        // Resolve handle if unknown
        const known = db.prepare(`SELECT 1 FROM handles WHERE did = ?`).get(did)
        if (!known) {
          const pdsUrl = process.env.PDS_URL || 'http://localhost:3000'
          try {
            const res = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.describeRepo?repo=${did}`)
            if (res.ok) {
              const data = (await res.json()) as any
              if (data.handle) upsertHandle.run(did, data.handle)
            }
          } catch {}
        }
        broadcast({ type: 'dream', data: { uri, did } })
        console.log(`[firehose] indexed dream: ${uri}`)
      }

      if (collection === 'community.dreamlog.like') {
        const subCid = record.subject?.cid?.value
          ? Buffer.from(record.subject.cid.value).toString('base64url')
          : String(record.subject?.cid || '')
        insertLike.run(
          uri, cidStr, did,
          record.subject?.uri || '', subCid,
          record.createdAt
        )
        broadcast({ type: 'like', data: { uri, did, subjectUri: record.subject?.uri } })
        console.log(`[firehose] indexed like: ${uri}`)
      }

      if (collection === 'community.dreamlog.comment') {
        const subCid = record.subject?.cid?.value
          ? Buffer.from(record.subject.cid.value).toString('base64url')
          : String(record.subject?.cid || '')
        insertComment.run(
          uri, cidStr, did,
          record.subject?.uri || '', subCid,
          record.text, record.createdAt
        )
        broadcast({ type: 'comment', data: { uri, did, subjectUri: record.subject?.uri } })
        console.log(`[firehose] indexed comment: ${uri}`)
      }

      if (collection === 'community.dreamlog.follow') {
        insertFollow.run(uri, cidStr, did, record.subject, record.createdAt)
        broadcast({ type: 'follow', data: { uri, did, subjectDid: record.subject } })
        console.log(`[firehose] indexed follow: ${uri}`)
      }
    }
  }
}

async function resolveHandles(pdsUrl: string) {
  try {
    const res = await fetch(`${pdsUrl}/xrpc/com.atproto.sync.listRepos?limit=100`)
    if (!res.ok) return
    const { repos } = (await res.json()) as any
    for (const repo of repos || []) {
      try {
        const descRes = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.describeRepo?repo=${repo.did}`)
        if (descRes.ok) {
          const data = (await descRes.json()) as any
          if (data.handle) upsertHandle.run(repo.did, data.handle)
        }
      } catch {}
    }
    console.log(`[firehose] resolved ${repos?.length || 0} handles`)
  } catch (err: any) {
    console.error('[firehose] handle resolution error:', err.message)
  }
}

// Also do initial indexing of existing records
export async function indexExisting() {
  const pdsUrl = process.env.PDS_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${pdsUrl}/xrpc/com.atproto.sync.listRepos?limit=100`)
    if (!res.ok) return
    const { repos } = (await res.json()) as any

    for (const repo of repos || []) {
      const did = repo.did
      for (const collection of COLLECTIONS) {
        try {
          const recRes = await fetch(
            `${pdsUrl}/xrpc/com.atproto.repo.listRecords?repo=${did}&collection=${collection}&limit=100`
          )
          if (!recRes.ok) continue
          const { records } = (await recRes.json()) as any
          for (const rec of records || []) {
            if (collection === 'community.dreamlog.dream') {
              insertDream.run(
                rec.uri, rec.cid, did,
                rec.value.text, rec.value.vividness, rec.value.weirdness, rec.value.mood,
                rec.value.tags ? JSON.stringify(rec.value.tags) : null,
                rec.value.image ? 1 : 0,
                rec.value.createdAt
              )
            }
            if (collection === 'community.dreamlog.like') {
              insertLike.run(
                rec.uri, rec.cid, did,
                rec.value.subject.uri, rec.value.subject.cid,
                rec.value.createdAt
              )
            }
            if (collection === 'community.dreamlog.comment') {
              insertComment.run(
                rec.uri, rec.cid, did,
                rec.value.subject.uri, rec.value.subject.cid,
                rec.value.text, rec.value.createdAt
              )
            }
            if (collection === 'community.dreamlog.follow') {
              insertFollow.run(
                rec.uri, rec.cid, did,
                rec.value.subject, rec.value.createdAt
              )
            }
          }
        } catch {}
      }
    }
    console.log('[firehose] initial indexing complete')
  } catch (err: any) {
    console.error('[firehose] initial indexing error:', err.message)
  }
}
