export interface FeedSkeleton {
  posts: { post: string }[]
  cursor?: string
}

export interface Feed {
  id: string
  name: string
  description: string
  getSkeleton(params: {
    limit: number
    cursor?: string
    did?: string
  }): FeedSkeleton
}
