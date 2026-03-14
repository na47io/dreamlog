import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'dreamlog.db')

export const db = new Database(DB_PATH)

// WAL mode for better concurrent reads
db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS dreams (
    uri TEXT PRIMARY KEY,
    cid TEXT NOT NULL,
    did TEXT NOT NULL,
    text TEXT NOT NULL,
    vividness INTEGER NOT NULL,
    weirdness INTEGER NOT NULL,
    mood TEXT NOT NULL,
    tags TEXT, -- JSON array
    has_image INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    indexed_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS likes (
    uri TEXT PRIMARY KEY,
    cid TEXT NOT NULL,
    did TEXT NOT NULL,
    subject_uri TEXT NOT NULL,
    subject_cid TEXT NOT NULL,
    created_at TEXT NOT NULL,
    indexed_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_dreams_created_at ON dreams(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_dreams_did ON dreams(did);
  CREATE INDEX IF NOT EXISTS idx_dreams_weirdness ON dreams(weirdness DESC);
  CREATE INDEX IF NOT EXISTS idx_dreams_mood ON dreams(mood);
  CREATE INDEX IF NOT EXISTS idx_likes_subject_uri ON likes(subject_uri);
  CREATE INDEX IF NOT EXISTS idx_likes_did ON likes(did);

  CREATE TABLE IF NOT EXISTS comments (
    uri TEXT PRIMARY KEY,
    cid TEXT NOT NULL,
    did TEXT NOT NULL,
    subject_uri TEXT NOT NULL,
    subject_cid TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    indexed_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_comments_subject_uri ON comments(subject_uri);
  CREATE INDEX IF NOT EXISTS idx_comments_did ON comments(did);

  CREATE TABLE IF NOT EXISTS follows (
    uri TEXT PRIMARY KEY,
    cid TEXT NOT NULL,
    did TEXT NOT NULL,
    subject_did TEXT NOT NULL,
    created_at TEXT NOT NULL,
    indexed_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_follows_unique ON follows(did, subject_did);
  CREATE INDEX IF NOT EXISTS idx_follows_did ON follows(did);
  CREATE INDEX IF NOT EXISTS idx_follows_subject ON follows(subject_did);

  CREATE TABLE IF NOT EXISTS handles (
    did TEXT PRIMARY KEY,
    handle TEXT NOT NULL,
    avatar_cid TEXT
  );
`)

export type Dream = {
  uri: string
  cid: string
  did: string
  text: string
  vividness: number
  weirdness: number
  mood: string
  tags: string | null
  created_at: string
  indexed_at: string
}

export type Like = {
  uri: string
  cid: string
  did: string
  subject_uri: string
  subject_cid: string
  created_at: string
  indexed_at: string
}
