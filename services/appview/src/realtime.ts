import { WebSocketServer, WebSocket } from 'ws'
import type { Server } from 'http'

const clients = new Set<WebSocket>()

export function attachWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' })
  console.log(`[realtime] websocket attached at /ws`)

  wss.on('connection', (ws) => {
    clients.add(ws)
    broadcastPresence()
    ws.on('close', () => {
      clients.delete(ws)
      broadcastPresence()
    })
  })
}

export function getOnlineCount() {
  return clients.size
}

function broadcastPresence() {
  broadcast({ type: 'presence', data: { online: clients.size } })
}

export function broadcast(event: { type: string; data: any }) {
  const msg = JSON.stringify(event)
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg)
    }
  }
}
