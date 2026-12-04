import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { logger } from '../utils/logger.js';

const DB_PATH = process.env.DB_PATH || 'storage/data.db';

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.mkdirSync('storage/transcripts', { recursive: true });
fs.mkdirSync('storage/cache', { recursive: true });

// Export the connection immediately so repositories can import it
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS guilds (
      guild_id TEXT PRIMARY KEY,
      prefix TEXT DEFAULT '!',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
      ticket_category_channel TEXT,
      ticket_parent_id TEXT,
      panel_publish_channel_id TEXT,
      support_role_id TEXT,
      staff_role_id TEXT,
      log_channel_id TEXT,
      transcript_channel_id TEXT,
      max_open_tickets INTEGER DEFAULT 3,
      auto_close_hours INTEGER DEFAULT 0,
      inactive_hours INTEGER DEFAULT 0,
      dm_on_close INTEGER DEFAULT 1,
      delete_on_close INTEGER DEFAULT 0,
      rating_enabled INTEGER DEFAULT 1,
      maintenance INTEGER DEFAULT 0,
      language TEXT DEFAULT 'en'
    );

    CREATE TABLE IF NOT EXISTS ticket_panels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
      channel_id TEXT NOT NULL,
      message_id TEXT,
      title TEXT,
      description TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      emoji TEXT DEFAULT '🎫',
      description TEXT,
      discord_category_id TEXT,
      support_role_id TEXT,
      max_open INTEGER DEFAULT 3,
      welcome_message TEXT,
      priority TEXT DEFAULT 'normal',
      position INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL UNIQUE,
      number INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      category_id INTEGER REFERENCES ticket_categories(id) ON DELETE SET NULL,
      status TEXT DEFAULT 'open',
      priority TEXT DEFAULT 'normal',
      claimed_by TEXT,
      claimed_at INTEGER,
      reason TEXT,
      created_at INTEGER NOT NULL,
      closed_at INTEGER,
      closed_by TEXT,
      close_reason TEXT,
      reopened_at INTEGER,
      deleted_at INTEGER,
      last_activity INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_members (
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      added_at INTEGER NOT NULL,
      PRIMARY KEY (ticket_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS ticket_claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      staff_id TEXT NOT NULL,
      claimed_at INTEGER NOT NULL,
      unclaimed_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS ticket_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL,
      author_tag TEXT,
      author_avatar TEXT,
      content TEXT,
      attachments TEXT,
      created_at INTEGER NOT NULL,
      edited_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS ticket_transcripts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      file_path TEXT NOT NULL,
      format TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      staff_id TEXT,
      rating INTEGER NOT NULL,
      feedback TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      ticket_id INTEGER,
      action TEXT NOT NULL,
      actor_id TEXT,
      details TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff_statistics (
      guild_id TEXT NOT NULL,
      staff_id TEXT NOT NULL,
      tickets_claimed INTEGER DEFAULT 0,
      tickets_closed INTEGER DEFAULT 0,
      total_response_time INTEGER DEFAULT 0,
      response_count INTEGER DEFAULT 0,
      PRIMARY KEY (guild_id, staff_id)
    );

    CREATE TABLE IF NOT EXISTS user_statistics (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      tickets_opened INTEGER DEFAULT 0,
      tickets_closed INTEGER DEFAULT 0,
      PRIMARY KEY (guild_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS blacklists (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      reason TEXT,
      created_by TEXT,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (guild_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_tickets_guild_status ON tickets(guild_id, status);
    CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets(guild_id, user_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_channel ON tickets(channel_id);
    CREATE INDEX IF NOT EXISTS idx_categories_guild ON ticket_categories(guild_id);
    CREATE INDEX IF NOT EXISTS idx_logs_guild ON ticket_logs(guild_id);
  `);

  // Safe migrations for pre-existing databases
  const cols = db.prepare(`PRAGMA table_info(guild_settings)`).all();
  if (!cols.some((c) => c.name === 'ticket_parent_id')) {
    db.exec(`ALTER TABLE guild_settings ADD COLUMN ticket_parent_id TEXT`);
    logger.info('Migrated: added guild_settings.ticket_parent_id');
  }
  if (!cols.some((c) => c.name === 'panel_publish_channel_id')) {
    db.exec(`ALTER TABLE guild_settings ADD COLUMN panel_publish_channel_id TEXT`);
    logger.info('Migrated: added guild_settings.panel_publish_channel_id');
  }

  logger.success('Database migrated');
}

migrate();

export function tx(fn) {
  return db.transaction(fn)();
}