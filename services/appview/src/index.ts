import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import { feedRoutes } from './routes/feed.js'
import { dreamRoutes } from './routes/dream.js'
import { profileRoutes } from './routes/profile.js'
import { socialRoutes } from './routes/social.js'
import { statsRoutes } from './routes/stats.js'
import { startFirehose, indexExisting } from './firehose.js'
import { attachWebSocket } from './realtime.js'

const app = new Hono()

app.use('*', cors())

app.route('/', feedRoutes)
app.route('/', dreamRoutes)
app.route('/', profileRoutes)
app.route('/', socialRoutes)
app.route('/', statsRoutes)

app.get('/health', (c) => c.json({ ok: true }))

const port = parseInt(process.env.PORT || '4000')

const server = serve({ fetch: app.fetch, port }, () => {
  console.log(`[appview] listening on :${port}`)
})

// Attach WebSocket to the same HTTP server
attachWebSocket(server as any)

// Index existing records first, then subscribe to firehose for new ones
indexExisting().then(() => {
  startFirehose()
})
