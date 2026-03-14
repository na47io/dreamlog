export function mapDream(d: any) {
  return {
    uri: d.uri,
    cid: d.cid,
    did: d.did,
    handle: d.handle || d.did.slice(-8),
    text: d.text,
    vividness: d.vividness,
    weirdness: d.weirdness,
    mood: d.mood,
    tags: d.tags ? JSON.parse(d.tags) : [],
    likeCount: d.like_count,
    commentCount: d.comment_count,
    hasImage: !!d.has_image,
    createdAt: d.created_at,
  }
}
