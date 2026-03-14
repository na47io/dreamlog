import type { Feed } from './types.js'
import { recentFeed } from './recent.js'
import { followingFeed } from './following.js'
import { authorFeed } from './author.js'

const feeds = new Map<string, Feed>()

feeds.set(recentFeed.id, recentFeed)
feeds.set(followingFeed.id, followingFeed)
feeds.set(authorFeed.id, authorFeed)

export function getFeed(id: string): Feed | undefined {
  return feeds.get(id)
}

export function listFeeds(): { id: string; name: string; description: string }[] {
  return Array.from(feeds.values()).map((f) => ({
    id: f.id,
    name: f.name,
    description: f.description,
  }))
}
