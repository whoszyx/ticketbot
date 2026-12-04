import { db } from '../database.js';
import { now } from '../../utils/time.js';

export const BlacklistRepository = {
  add(guildId, userId, reason, by) {
    db.prepare(
      `INSERT OR REPLACE INTO blacklists (guild_id, user_id, reason, created_by, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(guildId, userId, reason, by, now());
  },
  remove(guildId, userId) {
    db.prepare(`DELETE FROM blacklists WHERE guild_id = ? AND user_id = ?`).run(guildId, userId);
  },
  get(guildId, userId) {
    return db.prepare(`SELECT * FROM blacklists WHERE guild_id = ? AND user_id = ?`).get(guildId, userId);
  },
  list(guildId) {
    return db.prepare(`SELECT * FROM blacklists WHERE guild_id = ?`).all(guildId);
  }
};